import { BoardDefinition, Color, Move, PieceDefinition } from './types';

export type P2PMessage =
  | { type: 'move'; move: Move }
  | { type: 'reset' }
  | { type: 'resign'; color: Color }
  | { type: 'draw_offer'; color: Color }
  | { type: 'draw_accept' }
  | { type: 'chat'; text: string; sender: Color };

export interface P2PInvitePayload {
  sdp: RTCSessionDescriptionInit;
  hostColor: Color;
  board: BoardDefinition;
  customPieces: PieceDefinition[];
}

export interface P2PAnswerPayload {
  sdp: RTCSessionDescriptionInit;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function encodePayload(obj: unknown): string {
  const json = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(json)));
}

function decodePayload<T>(code: string): T | null {
  try {
    const json = decodeURIComponent(escape(atob(code.trim())));
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

function waitForIceComplete(pc: RTCPeerConnection, timeoutMs = 4500): Promise<void> {
  return new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') {
      resolve();
      return;
    }
    const timer = window.setTimeout(() => resolve(), timeoutMs);
    const onState = () => {
      if (pc.iceGatheringState === 'complete') {
        window.clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onState);
        resolve();
      }
    };
    pc.addEventListener('icegatheringstatechange', onState);
  });
}

export class P2PSession {
  private pc: RTCPeerConnection;
  private channel: RTCDataChannel | null = null;
  public role: 'host' | 'guest';
  public localColor: Color;
  private onMessageCb: (msg: P2PMessage) => void;
  private onStatusCb: (status: 'connecting' | 'connected' | 'disconnected') => void;

  constructor(
    role: 'host' | 'guest',
    localColor: Color,
    onMessage: (msg: P2PMessage) => void,
    onStatus: (status: 'connecting' | 'connected' | 'disconnected') => void
  ) {
    this.role = role;
    this.localColor = localColor;
    this.onMessageCb = onMessage;
    this.onStatusCb = onStatus;
    this.pc = new RTCPeerConnection(RTC_CONFIG);

    this.pc.onconnectionstatechange = () => {
      const st = this.pc.connectionState;
      if (st === 'connected') this.onStatusCb('connected');
      else if (st === 'disconnected' || st === 'failed' || st === 'closed') {
        this.onStatusCb('disconnected');
      }
    };
  }

  private attachChannel(ch: RTCDataChannel) {
    this.channel = ch;
    ch.onopen = () => this.onStatusCb('connected');
    ch.onclose = () => this.onStatusCb('disconnected');
    ch.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.data)) as P2PMessage;
        this.onMessageCb(parsed);
      } catch {
        // ignore malformed packets
      }
    };
  }

  /** Host creates an invite code containing WebRTC Offer + ICE + Board snapshot. */
  public async createHostInvite(
    board: BoardDefinition,
    customPieces: PieceDefinition[]
  ): Promise<string> {
    this.onStatusCb('connecting');
    const dc = this.pc.createDataChannel('chessforge-p2p', { ordered: true });
    this.attachChannel(dc);
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    await waitForIceComplete(this.pc);
    const payload: P2PInvitePayload = {
      sdp: this.pc.localDescription!,
      hostColor: this.localColor,
      board: { ...board, isBuiltin: false },
      customPieces: customPieces.filter((p) => !p.isBuiltin),
    };
    return encodePayload(payload);
  }

  /** Host completes handshake by applying Guest's Answer code. */
  public async acceptGuestAnswer(answerCode: string): Promise<boolean> {
    const decoded = decodePayload<P2PAnswerPayload>(answerCode);
    if (!decoded?.sdp) return false;
    await this.pc.setRemoteDescription(new RTCSessionDescription(decoded.sdp));
    return true;
  }

  /** Guest decodes Host's Invite code, returns synced board + Answer code to send back. */
  public async acceptHostInvite(inviteCode: string): Promise<{
    answerCode: string;
    hostColor: Color;
    board: BoardDefinition;
    customPieces: PieceDefinition[];
  } | null> {
    const decoded = decodePayload<P2PInvitePayload>(inviteCode);
    if (!decoded?.sdp || !decoded?.board) return null;
    this.onStatusCb('connecting');
    this.pc.ondatachannel = (ev) => this.attachChannel(ev.channel);
    await this.pc.setRemoteDescription(new RTCSessionDescription(decoded.sdp));
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await waitForIceComplete(this.pc);
    const answerCode = encodePayload({ sdp: this.pc.localDescription! } satisfies P2PAnswerPayload);
    return {
      answerCode,
      hostColor: decoded.hostColor,
      board: decoded.board,
      customPieces: decoded.customPieces ?? [],
    };
  }

  public send(msg: P2PMessage) {
    if (this.channel && this.channel.readyState === 'open') {
      this.channel.send(JSON.stringify(msg));
    }
  }

  public close() {
    try {
      this.channel?.close();
      this.pc.close();
    } catch {
      // ignore
    }
    this.onStatusCb('disconnected');
  }
}
