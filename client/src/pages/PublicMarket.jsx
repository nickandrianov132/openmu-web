import { Tooltip } from "react-tooltip";
import { useFetchMarketItemsPublicQuery } from "../services/userApi";
import MarketItemCard from "./pagesComponents/MarketComponents/MarketItemCard";
import { getItemDetails, getItemName, getItemTitleColor, isArmor, isCapeDL, isMagicWeapon, isWeapon } from "../utils/muItemsFunctions";
import { useEffect, useState } from "react";
import PageButton from "./pagesComponents/MarketComponents/PageButton";
import MarketPanel from "./pagesComponents/MarketComponents/MarketPanel";
import { useSelector } from "react-redux";
import MarketPopUp from "./pagesComponents/MarketComponents/MarketPopUp";
import MuItemTooltip from "../components/MuItemTooltip";


const PublicMarket = () => {
    const marketQueryInfo = useSelector(state => state.marketQuery)
    const [pages, setPages] = useState([])

    const {data: marketData, isError, isSuccess} = useFetchMarketItemsPublicQuery(marketQueryInfo);
    let range = [];
    let totalPages = 1;
    let currentPage = 1;
    let boundary = 1;

    // console.log(marketData);
    // console.log(userInfo);
    // console.log(marketQueryInfo);

    useEffect(() => {
        if(isSuccess ) {
            try {
                
            currentPage = marketData.meta.currentPage;
            totalPages = marketData.meta.totalPages;

            for(let i = 1; i<= totalPages; i++) {
                if(i=== 1 || i === totalPages || (i >= currentPage - boundary && i <= currentPage + boundary)) {
                    range.push(i);
                } else if(range[range.length - 1] !== '...') {
                    range.push('...');
                }
            }
            setPages(range)
            } catch (error) {
                console.log(error);
            }
        }
    }, [isSuccess, marketData])


    return (
        <div className="market_container">
            <MarketPanel />
            {isSuccess && marketData.items?.length > 0 ?
                <div className="market_items_grid_wrapper">
                    {marketData.items?.map((item) => 
                        <MarketItemCard
                            key={item.ItemSerial}  
                            info={item.itemData}
                            item={item}
                            
                        />
                    )}
                    <MarketPopUp />
                </div>
                :
                <div className="items_not_found">Items not found...</div>
            }
            <div className="pages_btns_container">
                {isSuccess && 
                    pages.map((p, i) =>
                        <PageButton key={i} page={p} isActive={p === marketQueryInfo.page} />
                        // <PageButton key={i} page={p} isActive={p === page} setPage={setPage}/>
                    )
                }
            </div>
       <MuItemTooltip id="main-tooltip" />

        </div>
    );
}

export default PublicMarket;
