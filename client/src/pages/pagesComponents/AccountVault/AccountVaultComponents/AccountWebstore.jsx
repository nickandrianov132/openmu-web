import { useDispatch, useSelector } from "react-redux";
import { useFetchAccountWebstoreQuery } from "../../../../services/userApi";
import Spinner from "../../../../components/Spinner";
import { useNavigate } from "react-router-dom";
import { HOME_ROUTE } from "../../../../utils/constants";
import { getItemIconPath, getItemSize } from "../../../../utils/muItemsFunctions";
import MuItemTooltip from "../../../../components/MuItemTooltip";
import { useEffect } from "react";
import { updateItem } from "../../../../store/slices/itemSelectedSlice";
import ZenSection from "./ZenSection";
import { updateMenuState } from "../../../../store/slices/sellMenuState";

const AccountWebstore = () => {
  const { accessToken } = useSelector((state) => state.user);
  const itemSelectedData = useSelector((state) => state.itemSelected);
  const { isMenu } = useSelector((state) => state.sellMenuState);
  const {
    data: accWebstore,
    isLoading,
    isError,
    isSuccess,
    error: webstoreError,
  } = useFetchAccountWebstoreQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!accessToken) {
      navigate(HOME_ROUTE);
    }
  }, [accessToken]);

  function handlerSelectItem(i) {
    const { isWebstore, isSelected, itemSlot } = itemSelectedData;
    const selected =
      i.slot === itemSlot && isSelected && isWebstore ? false : true;
    const itemObj = {
      ...itemSelectedData,
      isVault: false,
      isWebstore: true,
      isSelected: selected,
      itemSlot: i.slot,
      itemSerial: i.itemId,
      width: i.width,
      height: i.height,
      categoryId: i.cat,
    };
    if (isMenu) {
      dispatch(updateMenuState({ isMenu: false }));
    }
    dispatch(updateItem(itemObj));
  }

  return (
    <>
      {isLoading && <Spinner />}
      {isSuccess && (
        <div className="vault_container">
        <h3 className="title">Account Web-Store</h3>

        <div className="vault_wrapper">
            <div className="vault_grid">
            {/* 120 фоновых ячеек 8x15 на весь контейнер */}
            {Array.from({ length: 120 }).map((_, idx) => (
                <div
                key={`empty-${idx}`}
                className="vault_empty_slot"
                style={{
                    gridColumnStart: (idx % 8) + 1,
                    gridRowStart: Math.floor(idx / 8) + 1,
                }}
                />
            ))}

            {/* Сами предметы поверх сетки */}
            {isSuccess &&
                accWebstore.items?.map((item) => {
                if (item != null) {
                    const isSelected =
                    itemSelectedData.itemSlot === item.slot &&
                    itemSelectedData.isWebstore &&
                    itemSelectedData.isSelected;
                    const size = getItemSize(item.cat, item.id);
                    const w = item.width || size.width;
                    const h = item.height || size.height;

                    return (
                    <div
                        key={item.itemId || item.slot}
                        className={`vault_item ${isSelected ? "selected" : ""}`}
                        onClick={() => handlerSelectItem(item)}
                        data-tooltip-id="main-tooltip"
                        data-tooltip-content={JSON.stringify(item)}
                        style={{
                        gridColumnStart: (item.slot % 8) + 1,
                        gridColumnEnd: `span ${w}`,
                        gridRowStart: Math.floor(item.slot / 8) + 1,
                        gridRowEnd: `span ${h}`,
                        }}
                    >
                        <img
                        className="vault_item_image"
                        src={getItemIconPath(item.cat, item.id, item.level)}
                        alt={item.name || "item"}
                        />
                    </div>
                    );
                }
                return null;
                })}
            </div>
          </div>
          <ZenSection zen={accWebstore.zen} success={isSuccess} />

          {isError && (
            <div className="vault_error_container">
              <h3 className="title">Error:</h3>
              <span className="vault_error_message">
                {webstoreError?.data?.message}
              </span>
            </div>
          )}

          <MuItemTooltip id="main-tooltip-ws" />
        </div>
      )}
    </>
  );
};

export default AccountWebstore;
