import { useDispatch, useSelector } from "react-redux";
import { GiArmoredPants, GiArrowhead, GiBarbute, GiBattleAxe, GiBigDiamondRing, GiBoltShield, GiBreastplate, GiBroadsword, GiCrystalWand, GiCutDiamond, GiDigDug, GiFlangedMace, GiGauntlet, GiGemPendant, GiHeavyArrow, GiLegArmor, GiLibertyWing, GiMailedFist, GiOpenTreasureChest, GiSwapBag, GiTiedScroll } from "react-icons/gi";
import { updateMarketQuery } from "../../../store/slices/marketQuerySlice";
import { useState } from "react";
import { useEffect } from "react";

const MarketPanel = () => {
    const { catId: searchCategory, search = "" } = useSelector(state => state.marketQuery)
    const dispatch = useDispatch();
    const [searchTerm, setSearchTerm] = useState(search || "");
    // console.log(searchCategory);

    // Автопоиск с задержкой 400 мс после остановки ввода
    useEffect(() => {
    const timer = setTimeout(() => {
        if (searchTerm !== search) {
        dispatch(updateMarketQuery({ search: searchTerm.trim(), page: 1 }));
        }
    }, 400);

    return () => clearTimeout(timer);
    }, [searchTerm, search, dispatch]);
    return (
            <div className="market_nav_panel">  
                <GiBroadsword   /* catId: 0  */ 
                    className={searchCategory === 0 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 0, page: 1 }))} 
                />
                <GiCrystalWand  /* catId: 5  */ 
                    className={searchCategory === 5 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 5, page: 1 }))} 
                />
                <GiHeavyArrow   /* catId: 4  */ 
                    className={searchCategory === 4 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 4, page: 1 }))} 
                />
                <GiFlangedMace  /* catId: 2  */ 
                    className={searchCategory === 2 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 2, page: 1 }))} 
                />
                <GiArrowhead    /* catId: 3  */ 
                    className={searchCategory === 3 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 3, page: 1 }))} 
                />
                <GiBattleAxe    /* catId: 1  */ 
                    className={searchCategory === 1 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 1, page: 1 }))} 
                />
                <GiBarbute      /* catId: 7  */ 
                    className={searchCategory === 7 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 7, page: 1 }))} 
                />
                <GiBreastplate  /* catId: 8  */ 
                    className={searchCategory === 8 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 8, page: 1 }))} 
                />
                <GiArmoredPants /* catId: 9  */ 
                    className={searchCategory === 9 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 9, page: 1 }))} 
                />
                <GiLegArmor     /* catId: 11 */ 
                    className={searchCategory === 11 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 11, page: 1 }))} 
                />
                <GiGauntlet     /* catId: 10 */ 
                    className={searchCategory === 10 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 10, page: 1 }))} 
                />
                <GiBoltShield   /* catId: 6  */ 
                    className={searchCategory === 6 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 6, page: 1 }))} 
                />
                <GiBigDiamondRing /* catId: 13 (Rings)    */ 
                    className={searchCategory === 13 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 13, page: 1 }))} 
                />
                <GiGemPendant     /* catId: 14 (Pendants) */ 
                    className={searchCategory === 14 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 14, page: 1 }))} 
                />
                <GiLibertyWing    /* catId: 12 (Wings)    */ 
                    className={searchCategory === 12 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 12, page: 1 }))} 
                />
                <GiCutDiamond     /* catId: 16 (Jewels)   */ 
                    className={searchCategory === 16 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 16, page: 1 }))} 
                />
                <GiTiedScroll     /* catId: 15 (Scrolls)  */ 
                    className={searchCategory === 15 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 15, page: 1 }))} 
                />
                <GiSwapBag        /* catId: 17 (Pets/Misc)*/ 
                    className={searchCategory === 17 ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: 17, page: 1 }))} 
                />
                <GiOpenTreasureChest /* catId: null (All) */ 
                    className={searchCategory === null ? "search_item active" : "search_item"}
                    onClick={() => dispatch(updateMarketQuery({ catId: null, page: 1 }))} 
                />
                <div className="market_search_wrapper">
                <input
                    type="text"
                    className="market_search_input"
                    placeholder="Search by item or seller..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button
                    type="button"
                    className="market_search_clear"
                    onClick={() => setSearchTerm("")}
                    >
                    ✕
                    </button>
                )}
                </div>
            </div>
    );
}

export default MarketPanel;
