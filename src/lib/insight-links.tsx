import { Fragment } from "react";
import { Link } from "react-router-dom";

/** Render only explicit HTTPS citations and same-site paths; never render arbitrary HTML. */
export function insightLinks(text: string) {
  const pattern = /\[([^\]]+)\]\((https:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)/g;
  const pieces = [];
  let position = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    pieces.push(<Fragment key={`text-${index}`}>{text.slice(position, index)}</Fragment>);
    const [full, label, href] = match;
    const className = "underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring";
    pieces.push(href.startsWith("/")
      ? <Link key={`link-${index}`} to={href} className={className}>{label}</Link>
      : <a key={`link-${index}`} href={href} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>);
    position = index + full.length;
  }
  pieces.push(<Fragment key="tail">{text.slice(position)}</Fragment>);
  return pieces;
}