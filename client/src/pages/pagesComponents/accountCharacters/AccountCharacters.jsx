import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import Spinner from "../../../components/Spinner";
import { HOME_ROUTE } from "../../../utils/constants";
import CharacterCard from "../RankingsComp/CharacterCard";
import { useFetchAccountCharQuery } from "../../../services/userApi";

const AccountCharacters = () => {
  const { data: characters, isLoading, isSuccess } = useFetchAccountCharQuery();
  const { accessToken } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!accessToken) {
      navigate(HOME_ROUTE);
    }
  }, [accessToken, navigate]);

  if (isLoading) {
    return <Spinner />;
  }

  if (!isSuccess || !characters || characters.length === 0) {
    return <p className="no_chars_msg">No characters found on this account.</p>;
  }

  const activeChar = characters[selectedIndex] || characters[0];

  return (
    <div className="account_characters_wrapper">
      {/* Переключатель персонажей аккаунта (если их больше 1) */}
      {characters.length > 1 && (
        <div className="account_chars_tabs">
          {characters.map((char, idx) => (
            <button
              key={char.id}
              type="button"
              className={`char_tab_btn ${idx === selectedIndex ? "active" : ""}`}
              onClick={() => setSelectedIndex(idx)}
            >
              {char.cName} (Lvl {char.cLevel})
            </button>
          ))}
        </div>
      )}

      {/* Карточка выбранного персонажа с его статами и экипировкой */}
      <CharacterCard characterData={activeChar} />
    </div>
  );
};

export default AccountCharacters;
