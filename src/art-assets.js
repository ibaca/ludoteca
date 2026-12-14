// The published build supplies immutable paths; source files keep readable names.
const publishedArt=/* @art-paths */ {};

export function artAsset(path) {
  return publishedArt[path]??path;
}
