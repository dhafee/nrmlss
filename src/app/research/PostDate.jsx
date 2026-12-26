const month = new Intl.DateTimeFormat("en-GB", {
  month: "long", year: "numeric", timeZone: "UTC",
});

export default function PostDate({ post }) {
  return <time dateTime={post.published}>{month.format(new Date(post.published))}</time>;
}
