/* characters.js — 캐릭터 모듈 (Agent B)
 * 책임: 여자(P)·남자(M3)·강아지(D3)를 치비(2~2.5등신) 3D 모델로.
 * 머리 정면에 얼굴 사진(G3.state().imgs.woman/man/dog = HTMLImageElement) 텍스처.
 * update에서 매 프레임 상태(px,pz,dir,bob,moving)를 읽어 위치/바라보는 방향/걷기 애니메이션 반영.
 */
G3.register('characters', {
  build:function(G3){
    // TODO(Agent B): 치비 캐릭터 3종 생성(머리에 얼굴 텍스처)
  },
  update:function(dt,G3){
    // TODO(Agent B): P/M3/D3 위치·방향·걷기 반영
  }
});
