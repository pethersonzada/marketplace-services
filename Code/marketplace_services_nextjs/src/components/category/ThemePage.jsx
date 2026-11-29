import Link from "next/link";
import Image from "next/image";
import Title from "../ui/Title";
import Footer from "../ui/Footer";
import SearchForm from "../service-providers/SearchForm";
import "../../styles/home.css";
export default function ThemePage({ title, category, banner }) {
  return (
    <div className="page-container">
      <Title />
      <main className="main-content">
        <h1>{title}</h1>
        <SearchForm category={category} />
        <Link href={`/service-providers?category=${category}`} className="all-buttons">Ver prestadores da categoria</Link>
        <div className="banner-section"><div className="banner-wrapper"><Image src={banner} alt="" width={900} height={300} className="banner-image" /></div></div>
      </main>
      <Footer />
    </div>
  );
}
