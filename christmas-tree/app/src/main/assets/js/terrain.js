/* terrain.js — 지형·조경 모듈 (Agent A)
 * 책임: 지형 영역(잔디/눈/흙/모래/강/연못) + 조경(나무/덤불/꽃/벤치/가로등/눈사람/바위/울타리/야자/테이블).
 * G3.state().SCENERY 를 읽어 각 오브젝트를 (px,0,pz) 고정 월드 위치에 3D 메시로 배치.
 * 베이스 지면/길은 engine.js가 그린다. 이 모듈은 그 위에 디테일을 올린다.
 */
G3.register('terrain', {
  build:function(G3){
    // TODO(Agent A): 지형 영역 + SCENERY 3D 조경 생성
  },
  update:function(dt,G3){
    // (대부분 정적; 필요 시 흔들림 등)
  }
});
