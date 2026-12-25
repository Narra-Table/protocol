// Compile-time checks of how consumers use the generated types; `pnpm check` runs tsc over it.
import type {
  Asset,
  Audience,
  Block,
  BridgeContext,
  Character,
  ClientFrame,
  CpiMethods,
  Inline,
  Mark,
  MarkRoomRead,
  MediaSource,
  Member,
  Message,
  MessageSearchResult,
  MessageSubmit,
  Ok,
  PresenceStateFrame,
  PresenceUpdateFrame,
  QuoteView,
  ReorderMessages,
  ReorderMessagesResult,
  Room,
  RoomReadResult,
  ServerFrame,
  ServerFrames,
  UpdateCharacter,
  UpdateMessage,
  paths,
} from '../index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const assert = <T extends true>(): T => true as T;

export function handle(frame: ServerFrame): string {
  switch (frame.type) {
    case 'sync.batch':
      return frame.before + frame.after + (frame.changes.messages ?? []).length;
    case 'sync.heartbeat':
      return frame.checkpoint;
    case 'operation.receipt':
      return frame.requestId + (frame.error?.code ?? frame.receipt?.status ?? '');
    default:
      return frame.type;
  }
}

export const asset: Asset = {
  assetId: 'asset-1',
  mimeType: 'image/png',
  size: 1024,
};

export const mediaSources: MediaSource[] = [
  { kind: 'asset', assetId: 'asset-1' },
  { kind: 'external', url: 'https://example.com/map.png' },
];

export const marks: Mark[] = [
  { type: 'bold' },
  { type: 'color', value: '#ff0000' },
  { type: 'ruby', value: 'kana' },
];

export const inlines: Inline[] = [
  { type: 'text', text: 'hi', marks },
  { type: 'mention', targetId: 'u1' },
];

export const blocks: Block[] = [
  { type: 'paragraph', children: inlines },
  { type: 'image', source: { kind: 'asset', assetId: 'asset-1' }, alt: 'scene' },
  { type: 'audio', source: { kind: 'external', url: 'https://example.com/bgm.mp3' }, title: 'BGM' },
];

export const quotes: QuoteView[] = [
  {
    messageId: 'm1',
    available: true,
    previewText: 'hi',
    senderSnapshot: { name: 'KP', avatar: '', avatarMedia: { kind: 'asset', assetId: 'asset-1' } },
  },
  { messageId: 'm2', available: false },
];

export const member: Member = {
  userId: 'u1',
  name: 'Alice',
  role: 'member',
  joined: true,
  isOwner: false,
};

export const editPresentationOnly: UpdateMessage = {
  expectedRevision: '1',
  presentation: { kind: 'mask', maskId: 'mask-1', avatarId: 'av-1' },
};

export const presenceUpdate: PresenceUpdateFrame = {
  type: 'presence.update',
  roomId: 'r1',
  status: 'input',
  windowId: 'w1',
};

export const presenceState: PresenceStateFrame = {
  type: 'presence.state',
  roomId: 'r1',
  members: [{ userId: 'u1', status: 'input' }],
};

export const reorderReq: ReorderMessages = {
  messageIds: ['m2'],
  beforeMessageId: 'm1',
  expectedOrderRevision: '1',
};

export const readReq: MarkRoomRead = {
  upToMessageId: 'm2',
};

export const updateCharacter: UpdateCharacter = {
  expectedRevision: 'rev-1',
  data: { hp: 10 },
  presentation: {
    name: 'Investigator',
    avatar: '',
    avatarMedia: { kind: 'external', url: 'https://example.com/avatar.png' },
  },
};

export const submit: ClientFrame = {
  type: 'message.submit',
  requestId: 'r1',
  body: {
    clientOperationId: 'c1',
    roomId: 'room',
    presentation: { kind: 'account', avatarMedia: { kind: 'asset', assetId: 'asset-1' } },
    blocks,
    quoteMessageId: 'm1',
    audience: { kind: 'members', memberIds: ['u1'] },
  },
};

// @ts-expect-error members audience requires memberIds
export const badAudience: Audience = { kind: 'members' };
// @ts-expect-error presentation is required
export const badSubmit: MessageSubmit = { clientOperationId: 'c', roomId: 'r', blocks: [] };
// @ts-expect-error color mark requires value
export const badMarkMissingValue: Mark = { type: 'color' };
// @ts-expect-error bold mark rejects value
export const badMarkExtraValue: Mark = { type: 'bold', value: '#fff' };
// @ts-expect-error asset MediaSource requires assetId and rejects url
export const badMediaSource: MediaSource = { kind: 'asset', url: 'https://example.com/a.png' };
// @ts-expect-error image Block requires source
export const badImageBlock: Block = { type: 'image' };
// @ts-expect-error mention Inline requires targetId
export const badMentionInline: Inline = { type: 'mention' };

type MediaUploadBody = paths['/api/v2/media']['post']['requestBody']['content']['image/png'];
type MediaUploadStreamBody = paths['/api/v2/media']['post']['requestBody']['content']['application/octet-stream'];
export const uploadBlob: MediaUploadBody = new Blob(['bytes']);
export const uploadBytes: MediaUploadBody = new Uint8Array([1, 2, 3]);
export const uploadBuffer: MediaUploadStreamBody = new ArrayBuffer(4);
// @ts-expect-error media upload rejects plain string
export const badUploadString: MediaUploadBody = 'raw-bytes';
// @ts-expect-error media upload rejects number
export const badUploadNumber: MediaUploadBody = 123;

type MediaUploadOk = paths['/api/v2/media']['post']['responses'][200]['content']['application/json'];
type MediaReadContent = paths['/api/v2/media/{assetId}']['get']['responses'][200]['content'];
type PatchCharacter = paths['/api/v2/characters/{characterId}']['patch'];
type DeleteCharacter = paths['/api/v2/characters/{characterId}']['delete'];
type RoomMembersGet = paths['/api/v2/rooms/{roomId}/members']['get'];
type SpaceMembersGet = paths['/api/v2/spaces/{spaceId}/members']['get'];

type HistoryQuery = NonNullable<paths['/api/v2/rooms/{roomId}/messages']['get']['parameters']['query']>;
type HistoryOk = paths['/api/v2/rooms/{roomId}/messages']['get']['responses'][200]['content']['application/json'];
export const checks = [
  assert<Equal<HistoryQuery['limit'], number | undefined>>(),
  assert<Equal<HistoryOk['items'], Message[] | null>>(),
  assert<Equal<MediaUploadBody, Blob | ArrayBuffer | Uint8Array>>(),
  assert<Equal<MediaUploadOk, Asset>>(),
  assert<Equal<MediaReadContent['application/octet-stream'], Blob>>(),
  assert<Equal<MediaReadContent[keyof MediaReadContent], Blob>>(),
  assert<Equal<PatchCharacter['parameters']['path'], { characterId: string }>>(),
  assert<Equal<PatchCharacter['requestBody']['content']['application/json'], UpdateCharacter>>(),
  assert<Equal<PatchCharacter['responses'][200]['content']['application/json'], Character>>(),
  assert<Equal<DeleteCharacter['parameters']['path'], { characterId: string }>>(),
  assert<Equal<DeleteCharacter['responses'][200]['content']['application/json'], Ok>>(),
  assert<Equal<RoomMembersGet['parameters']['path'], { roomId: string }>>(),
  assert<Equal<RoomMembersGet['responses'][200]['content']['application/json'], Member[] | null>>(),
  assert<Equal<SpaceMembersGet['parameters']['path'], { spaceId: string }>>(),
  assert<Equal<SpaceMembersGet['responses'][200]['content']['application/json'], Member[] | null>>(),
  assert<Equal<ServerFrames['sync.heartbeat']['type'], 'sync.heartbeat'>>(),
  assert<Equal<ServerFrames['presence.state']['type'], 'presence.state'>>(),
  assert<Equal<CpiMethods['roll']['output'], number>>(),
  assert<Equal<paths['/api/v2/rooms/{roomId}/messages/reorder']['post']['responses'][200]['content']['application/json'], ReorderMessagesResult>>(),
  assert<Equal<paths['/api/v2/rooms/{roomId}/messages/search']['get']['responses'][200]['content']['application/json'], MessageSearchResult>>(),
  assert<Equal<paths['/api/v2/rooms/{roomId}/read']['post']['responses'][200]['content']['application/json'], RoomReadResult>>(),
  assert<Equal<paths['/api/v2/rooms/{roomId}/window-context']['get']['responses'][200]['content']['application/json'], BridgeContext>>(),
  assert<Equal<Room['unreadCount'], number>>(),
  assert<Equal<Room['orderRevision'], string>>(),
];
