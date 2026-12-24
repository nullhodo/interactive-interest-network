import { WordCloud } from "./components/WordCloud";
import { baseCategories } from "./data/interestData";
import "./styles/index.css";

export default function App() {
  return <WordCloud data={baseCategories} />;
}
