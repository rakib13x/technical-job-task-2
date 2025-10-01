import React from "react";

export default function Heading() {
  const words = ['Quick', 'Fast', 'Speedy'];
  const randomWord = words[Math.floor(Math.random() * words.length)];

  return (
    <span>{randomWord} delivery service in dhaka.</span>
  );
}