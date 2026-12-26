import { notFound } from "next/navigation";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { posts, getPost, getPreview } from "../posts";
import Cover from "../Cover";
import PostDate from "../PostDate";
import "../research.css";

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return { title: post.title + " | NRMLSS", description: post.summary };
}

export default async function Article({ params }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const next = posts[(posts.indexOf(post) + 1) % posts.length];
  return (
    <main className="journal">
      <div className="journal-shell">
        <article className="journal-story">
          <Link className="journal-back" href="/research"><FiArrowLeft /> Research journal</Link>
          <header>
            <div className="journal-meta">{post.topic} <i /> {getPreview(post).minutes} min read</div>
            <h1>{post.title}</h1>
            <p>{post.summary}</p>
            <div className="journal-byline">By NRMLSS <i /> <PostDate post={post} /></div>
          </header>
          <div className="journal-art"><Cover post={post} large /></div>
          <div className="journal-body">
            {post.sections.map(section => (
              <section key={section.title}>
                <h2>{section.title}</h2>
                {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}
            <Link className="journal-read" href={post.link[1]}>{post.link[0]} <FiArrowUpRight /></Link>
          </div>
        </article>
        <nav className="journal-next" aria-label="More reading">
          <Link href="/research"><FiArrowLeft /> All articles</Link>
          <Link href={`/research/${next.slug}`}>Next article <FiArrowRight /><span>{next.title}</span></Link>
        </nav>
      </div>
    </main>
  );
}
