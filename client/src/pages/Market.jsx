import { useFetchAccountInfoQuery, useFetchMarketItemsQuery } from "../services/userApi";
import MarketItemCard from "./pagesComponents/MarketComponents/MarketItemCard";
import MuItemTooltip from "../components/MuItemTooltip";
import { useEffect, useState } from "react";
import PageButton from "./pagesComponents/MarketComponents/PageButton";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { HOME_ROUTE } from "../utils/constants";
import MarketPopUp from "./pagesComponents/MarketComponents/MarketPopUp";
import { updateUserInfo } from "../store/slices/userInfoSlice";
import MarketPanel from "./pagesComponents/MarketComponents/MarketPanel";

const Market = () => {
  const { data: userInfo, isSuccess: isUserSuccess } = useFetchAccountInfoQuery();
  const { accessToken } = useSelector((state) => state.user);
  const marketQueryInfo = useSelector((state) => state.marketQuery);
  const [pages, setPages] = useState([]);

  const { data: marketData, isSuccess } = useFetchMarketItemsQuery(marketQueryInfo, {
    refetchOnMountOrArgChange: true,
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const boundary = 1;

  useEffect(() => {
    if (isUserSuccess && userInfo) {
      dispatch(
        updateUserInfo({
          accName: userInfo.accName,
          wCoins: userInfo.wCoinsC,
          gPoints: userInfo.goblinPoints,
          zen: Number(userInfo.accZen),
        })
      );
    }
  }, [isUserSuccess, userInfo, dispatch]);

  useEffect(() => {
    if (!accessToken) {
      navigate(HOME_ROUTE);
    }
  }, [accessToken, navigate]);

  useEffect(() => {
    if (isSuccess && accessToken && marketData?.meta) {
      const range = [];
      const currentPage = marketData.meta.currentPage;
      const totalPages = marketData.meta.totalPages;

      for (let i = 1; i <= totalPages; i++) {
        if (
          i === 1 ||
          i === totalPages ||
          (i >= currentPage - boundary && i <= currentPage + boundary)
        ) {
          range.push(i);
        } else if (range[range.length - 1] !== "...") {
          range.push("...");
        }
      }
      setPages(range);
    }
  }, [isSuccess, accessToken, marketData]);

  return (
    <div className="market_container">
      <MarketPanel />
      {isSuccess && marketData.items?.length > 0 ? (
        <div className="market_items_grid_wrapper">
          {marketData.items.map((item) => (
            <MarketItemCard
              key={item.marketId}
              info={item.itemData}
              item={item}
            />
          ))}
          <MarketPopUp />
        </div>
      ) : (
        <div className="items_not_found">Items not found...</div>
      )}
      <div className="pages_btns_container">
        {isSuccess &&
          pages.map((p, i) => (
            <PageButton key={i} page={p} isActive={p === marketQueryInfo.page} />
          ))}
      </div>

      <MuItemTooltip id="main-tooltip" />
    </div>
  );
};

export default Market;
