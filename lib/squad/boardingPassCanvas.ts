"use client";

import type { ComputedSquadSummary, SquadRoom } from "@/types/squad";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      linesDrawn += 1;
      if (linesDrawn >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
  return currentY;
}

export async function downloadBoardingPassPng(
  room: SquadRoom,
  summary: ComputedSquadSummary
): Promise<void> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm Off-White Story Background
  ctx.fillStyle = "#FAF9F6";
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative dots
  ctx.fillStyle = "rgba(11, 16, 32, 0.08)";
  for (let gx = 30; gx < width; gx += 42) {
    for (let gy = 30; gy < height; gy += 42) {
      ctx.beginPath();
      ctx.arc(gx, gy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main Midnight Navy Boarding Pass Card
  const cardX = 64;
  const cardY = 72;
  const cardW = width - 128;
  const cardH = height - 144;

  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = "#0B1020";
  ctx.fill();
  ctx.restore();

  // Top Header Tag
  roundRect(ctx, cardX + 48, cardY + 48, 430, 52, 26);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fill();
  ctx.fillStyle = "#C8FF00";
  ctx.font = "700 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("✈ TRIPSYNC × BUCKETLISTT PASS", cardX + 72, cardY + 81);

  // Room Code Pill
  roundRect(ctx, cardX + cardW - 250, cardY + 48, 202, 52, 26);
  ctx.fillStyle = "#C8FF00";
  ctx.fill();
  ctx.fillStyle = "#0B1020";
  ctx.font = "800 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(`CODE ${room.code}`, cardX + cardW - 224, cardY + 82);

  // Squad Name
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(`SQUAD: ${room.name.toUpperCase()}`, cardX + 48, cardY + 158);

  // Winning Adventure Headline
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 58px system-ui, -apple-system, sans-serif";
  const headlineEndY = wrapText(
    ctx,
    `${summary.winningAdventure.emoji} ${summary.winningAdventure.name}`,
    cardX + 48,
    cardY + 234,
    cardW - 96,
    68,
    2
  );

  // Dashed Perforated Divider
  const dividerY = headlineEndY + 56;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.moveTo(cardX + 32, dividerY);
  ctx.lineTo(cardX + cardW - 32, dividerY);
  ctx.stroke();
  ctx.restore();

  // Ticket notches
  ctx.fillStyle = "#FAF9F6";
  ctx.beginPath();
  ctx.arc(cardX, dividerY, 24, 0, Math.PI * 2);
  ctx.arc(cardX + cardW, dividerY, 24, 0, Math.PI * 2);
  ctx.fill();

  // Electric Lime 10% Lock Price Block
  const boxY = dividerY + 42;
  roundRect(ctx, cardX + 48, boxY, cardW - 96, 175, 28);
  ctx.fillStyle = "#C8FF00";
  ctx.fill();

  ctx.fillStyle = "#0B1020";
  ctx.font = "800 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("⚡ BUCKETLISTT 10% LOCK ADVANTAGE", cardX + 80, boxY + 46);
  ctx.font = "800 42px system-ui, -apple-system, sans-serif";
  ctx.fillText(summary.budgetResult.lockTodayHint, cardX + 80, boxY + 104);
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "rgba(11,16,32,0.8)";
  ctx.fillText(
    `Group Sweet Spot: ${summary.budgetResult.sweetSpotRange} · Pay rest when you reach!`,
    cardX + 80,
    boxY + 146
  );

  // Weekend & Commitment Row
  const infoY = boxY + 205;
  const halfW = (cardW - 120) / 2;

  roundRect(ctx, cardX + 48, infoY, halfW, 132, 24);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.fillStyle = "#C8FF00";
  ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("📅 BEST WEEKEND", cardX + 74, infoY + 42);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(summary.bestWeekend ? summary.bestWeekend.label : "Next Weekend", cardX + 74, infoY + 94);

  roundRect(ctx, cardX + 72 + halfW, infoY, halfW, 132, 24);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.fillStyle = "#C8FF00";
  ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("🤙 PINKY PROMISES", cardX + 98 + halfW, infoY + 42);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${summary.committedCount}/${room.members.length} Locked In`,
    cardX + 98 + halfW,
    infoY + 94
  );

  // Squad Roast Titles Block
  const roastY = infoY + 164;
  ctx.fillStyle = "#C8FF00";
  ctx.font = "800 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("😂 OFFICIAL SQUAD ROAST TITLES", cardX + 48, roastY);

  const titles = summary.roastTitles.slice(0, 3);
  if (titles.length === 0) {
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = "600 26px system-ui, -apple-system, sans-serif";
    ctx.fillText("Join our room & vote to stamp your Squad Roast Titles!", cardX + 48, roastY + 52);
  } else {
    titles.forEach((r, idx) => {
      const rowY = roastY + 24 + idx * 78;
      roundRect(ctx, cardX + 48, rowY, cardW - 96, 64, 18);
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(`${r.roastEmoji}  ${r.roastTitle}`, cardX + 74, rowY + 41);

      ctx.fillStyle = "#C8FF00";
      ctx.font = "800 24px system-ui, -apple-system, sans-serif";
      const winnerTxt = `${r.avatar} ${r.memberName}`;
      const wWidth = ctx.measureText(winnerTxt).width;
      ctx.fillText(winnerTxt, cardX + cardW - 74 - wWidth, rowY + 41);
    });
  }

  // Bottom Coral CTA Strip inside Poster
  const footerY = cardY + cardH - 124;
  roundRect(ctx, cardX + 48, footerY, cardW - 96, 78, 22);
  ctx.fillStyle = "#F24822";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 26px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    "🔥 TripSync · Lock 10% Slots on Bucketlistt",
    cardX + 96,
    footerY + 48
  );

  // Download PNG
  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.download = `TripSync-BoardingPass-${room.code}.png`;
  link.href = dataUrl;
  link.click();
}
