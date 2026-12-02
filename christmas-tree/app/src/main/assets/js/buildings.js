/* buildings.js — 건물 모듈 (Agent C)
 * 책임: 입장 가능 건물 4채(G3.state().BUILDINGS) + 장식 건물 10채(G3.state().DECOR)를
 * 서로 구분되는 3D 외관 모델로 (px,0,pz) 고정 위치에 배치.
 * 각 건물 style 문자열에 맞춰 형태 분화. 간판/이모지/이름표는 선택.
 */
G3.register('buildings', {
  build:function(G3){
    // TODO(Agent C): BUILDINGS + DECOR 3D 건물 생성
  },
  update:function(dt,G3){
    // (대부분 정적; 필요 시 창문 불빛 낮밤 등)
  }
});
