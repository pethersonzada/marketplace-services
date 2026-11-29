import SearchForm from "../service-providers/SearchForm";
import "../../styles/home.css";
export default function Main() {
  return (
    <div className="main-content">
      <div className="main-title"><h1>Tudo para facilitar o seu serviço!</h1></div>
      <div className="subtitle"><h3>Explore o catálogo demonstrativo por nome, profissão ou categoria.</h3></div>
      <SearchForm />
    </div>
  );
}
