import SearchForm from "../service-providers/SearchForm";
import "../../styles/home.css";
export default function Main({ databaseMode = false }) {
  return (
    <div className="main-content">
      <div className="main-title"><h1>Tudo para facilitar o seu serviço!</h1></div>
      <div className="subtitle"><h3>{databaseMode ? 'Encontre serviços por nome, profissão ou categoria.' : 'Explore o catálogo demonstrativo por nome, profissão ou categoria.'}</h3></div>
      <SearchForm />
    </div>
  );
}
