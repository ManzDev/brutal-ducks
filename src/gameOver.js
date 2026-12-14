// Cierre de partida: congela los patos, muestra el ganador y suena el jingle.
export function finishGame(scene, winner) {
  scene.state = 'gameover';
  scene.projectile = null;
  scene.aim.clear();

  scene.players.forEach((p) => {
    p.setActive(false);
    p.danceTimer = 0;
    p.go.setRotation(0);
    p.syncSprite?.();
    if (p.body.enable) {
      p.body.setVelocity(0, 0);
      p.body.setAllowGravity(false);
    }
  });

  const title = winner ? `¡Gana ${winner.name}!` : '¡Empate!';
  scene.hud.showResult(title, winner ? winner.color : 0xffd24a);
  scene.sfx.win();
}
