"use client";
import { useEffect, useState } from "react";

export default function Countdown({ first, last }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const update = () => {
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
      const days = Math.round((Date.parse(first) - Date.parse(today)) / 86400000);
      if (days > 1) setText(`${days} days to go`);
      else if (days === 1) setText("The celebrations begin tomorrow");
      else if (today <= last) setText("The celebrations are on");
      else setText("Thank you for celebrating with us");
    };
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [first, last]);
  return <p className="countdown">{text || " "}</p>;
}
