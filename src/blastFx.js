// Efecto visual de la explosión: destello, onda, fuego, chispas, humo y escombros.
const rand = (min, max) => min + Math.random() * (max - min);

export function blastFx(scene, x, y, radius) {
  const flash = scene.add.circle(x, y, radius * 0.6, 0xfffdf0, 0.95).setDepth(6);
  scene.tweens.add({
    targets: flash,
    scale: 1.7,
    alpha: 0,
    duration: 160,
    ease: 'Quad.Out',
    onComplete: () => flash.destroy(),
  });

  const wave = scene.add
    .circle(x, y, radius * 0.45, 0xffffff, 0)
    .setStrokeStyle(4, 0xffe9a8, 1)
    .setDepth(4);
  scene.tweens.add({
    targets: wave,
    scale: 2.3,
    alpha: 0,
    duration: 380,
    ease: 'Cubic.Out',
    onComplete: () => wave.destroy(),
  });

  const colors = [0xffdf6b, 0xffa63d, 0xff7a2f, 0xf2542d];
  for (let i = 0; i < 9; i++) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(0, radius * 0.4);
    const ball = scene.add
      .circle(
        x + Math.cos(angle) * dist,
        y + Math.sin(angle) * dist,
        rand(radius * 0.22, radius * 0.45),
        colors[i % colors.length],
        0.9,
      )
      .setDepth(4);
    scene.tweens.add({
      targets: ball,
      x: ball.x + Math.cos(angle) * radius * 0.35,
      y: ball.y + Math.sin(angle) * radius * 0.35 - radius * 0.1,
      scale: rand(1.2, 1.9),
      alpha: 0,
      duration: rand(260, 460),
      ease: 'Quad.Out',
      onComplete: () => ball.destroy(),
    });
  }

  for (let i = 0; i < 14; i++) {
    const angle = rand(0, Math.PI * 2);
    const dist = rand(radius * 0.7, radius * 1.4);
    const spark = scene.add.rectangle(x, y, 4, 2, 0xfff0b0).setDepth(4).setRotation(angle);
    scene.tweens.add({
      targets: spark,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist + 30,
      alpha: 0,
      duration: rand(280, 520),
      ease: 'Quad.Out',
      onComplete: () => spark.destroy(),
    });
  }

  for (let i = 0; i < 6; i++) {
    const puff = scene.add
      .circle(x + rand(-radius * 0.3, radius * 0.3), y + rand(-radius * 0.2, radius * 0.2), rand(radius * 0.2, radius * 0.35), 0x6b6b6b, 0.4)
      .setDepth(3);
    scene.tweens.add({
      targets: puff,
      y: puff.y - rand(30, 70),
      scale: 2.2,
      alpha: 0,
      duration: rand(600, 900),
      ease: 'Sine.Out',
      onComplete: () => puff.destroy(),
    });
  }

  for (let i = 0; i < 8; i++) {
    const angle = rand(Math.PI, Math.PI * 2);
    const chunk = scene.add.rectangle(x, y, rand(3, 7), rand(3, 7), 0x6a4527).setDepth(4);
    scene.tweens.add({
      targets: chunk,
      x: x + Math.cos(angle) * rand(radius * 0.6, radius * 1.3),
      y: y + Math.sin(angle) * rand(radius * 0.4, radius * 0.9),
      rotation: rand(-4, 4),
      alpha: 0,
      duration: rand(500, 800),
      ease: 'Quad.Out',
      onComplete: () => chunk.destroy(),
    });
  }

  const scorch = scene.add.circle(x, y, radius * 0.8, 0x1d120a, 0.35).setDepth(3);
  scene.tweens.add({
    targets: scorch,
    alpha: 0,
    duration: 1400,
    ease: 'Sine.Out',
    onComplete: () => scorch.destroy(),
  });
}
