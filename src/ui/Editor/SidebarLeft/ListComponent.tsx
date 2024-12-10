import React, { useState, useMemo, useEffect } from "react";
import { FiChevronDown, FiChevronRight, FiEdit } from "react-icons/fi";

import SearchInput from "@/ui/Shared/SearchInput";
import { ComponentInitType } from "@/types/layout";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { convertReuseList } from "@/utils/layoutUtils";
import {
  advancedComponents,
  advancedTypes,
  basicComponents,
} from "@/utils/constant";
import EditReuseCompModal from "@/ui/Editor/Modal/EditResueCompModal";
import { useCommonState } from "@/stores/useCommonState";
import { useUserContext } from "@/contexts/UserContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { decryptHook } from "@/utils/clientEncryption";
import { sendGTMEvent } from "@next/third-parties/google";
import { useStateActionsStore } from "@/stores/useStateActionsStore";
import { getReuseComponent } from "@/actions/componentActions";
import { componentSteps } from "@/utils/guideSteps";
import { useTour } from "@reactour/tour";

function ListComponent() {
  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  const { publicKey } = useUserContext();
  const { data } = useProjectContext();
  const { reuseComponents: defaultReuse } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const [searchQuery, setSearchQuery] = useState("");

  const expandedGroups = useCommonState((state) => state.expandedGroups);
  const setExpandedGroups = useCommonState((state) => state.setExpandedGroups);

  const setMessage = useMessageStore((state) => state.setMessage);
  const {
    plan: { features },
  } = useUserContext();

  const isRenewReuseAPI = useStateActionsStore(
    (state) => state.isRenewReuseAPI,
  );
  const setRenewReuseAPI = useStateActionsStore(
    (state) => state.setRenewReuseAPI,
  );

  const [reuseItems, setReuseItems] = useState(defaultReuse || []);

  useEffect(() => {
    if (!isRenewReuseAPI) return;
    (async () => {
      const data = await getReuseComponent();
      setReuseItems(JSON.parse(decryptHook(data, "actions_state")));
      setRenewReuseAPI(false);
    })();
  }, [isRenewReuseAPI]);

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedComponents");
    if (!tourCompleted) {
      if (setSteps) {
        setSteps(componentSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedComponents", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep]);

  const reusableComponents = useMemo(
    () => convertReuseList(reuseItems),
    [reuseItems],
  );
  const isAdvancedFeature =
    features.advancedComponents && features.componentReuse;

  const handleDragStart = (
    event: React.DragEvent<HTMLLIElement>,
    component: ComponentInitType,
  ) => {
    if (
      !isAdvancedFeature &&
      (advancedTypes.includes(component.type) || component.type === "group")
    ) {
      sendGTMEvent({
        event: "dragComponent",
        value: `dragged_type_${component.type}_advanced_on_free`,
      });
      setMessage({
        shown: true,
        message:
          "Đây là thành phần trả phí. Vui lòng nâng cấp lên gói cao hơn để sử dụng!",
        severity: "warning",
        duration: 4000,
      });
      return;
    }

    sendGTMEvent({
      event: "dragComponent",
      value: `dragged_type_${component.type}`,
    });

    const { type, data, name, height, width } = component;
    event.dataTransfer.setData(
      "componentData",
      JSON.stringify({
        type,
        name,
        data,
        height,
        width,
      }),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  const handleToggleGroup = (groupName: GroupName) => {
    setExpandedGroups({ [groupName]: !expandedGroups[groupName] });
  };

  type GroupName = "Cơ bản" | "Nâng Cao" | "Tái sử dụng";

  const groups: { [key in GroupName]: ComponentInitType[] } = useMemo(() => {
    const filterComponents = (components: ComponentInitType[]) =>
      components.filter((comp) =>
        (comp.name ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
      );

    return {
      "Tái sử dụng": filterComponents(reusableComponents),
      "Cơ bản": filterComponents(basicComponents),
      "Nâng Cao": filterComponents(advancedComponents),
    };
  }, [searchQuery, reusableComponents]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");

  const openModal = (id: string) => {
    setSelectedId(id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedId("");
  };

  const currentReuse = reuseItems.find((r) => r.documentId === selectedId);

  return (
    <div className="flex flex-col h-full w-full">
      <SearchInput
        handleSearch={(e) => setSearchQuery(e.target.value)}
        searchQuery={searchQuery}
        placeholder="Tìm kiếm thành phần..."
        className={"step-comp1"}
      />

      <div
        className={`flex-grow overflow-y-auto pr-1`}
        style={{ height: "calc(100vh - 300px)" }}
      >
        {(Object.keys(groups) as GroupName[]).map((groupName) => (
          <div key={groupName} className="mb-2">
            <div
              className="flex items-center justify-between cursor-pointer hover:bg-gray-100 p-2 rounded-lg"
              onClick={() => handleToggleGroup(groupName)}
            >
              <div className="flex items-center">
                {expandedGroups[groupName] ? (
                  <FiChevronDown className="mr-2" />
                ) : (
                  <FiChevronRight className="mr-2" />
                )}
                <h2
                  className={`"text-base font-semibold" ${groupName === "Tái sử dụng" ? "step-comp2" : ""}`}
                >
                  {groupName} ({groups[groupName].length})
                </h2>
              </div>
            </div>
            {expandedGroups[groupName] && (
              <ul className="space-y-2 mt-2">
                {groups[groupName].map((comp, index) => {
                  const { icon: ComponentIcon, name } = comp;
                  return (
                    <li
                      key={`${groupName}-${index}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, comp)}
                      className={`group flex items-center p-2 bg-gray-200 hover:bg-gray-300 rounded cursor-grab transition-colors duration-200 ease-in-out w-full ${index === 0 && groupName !== "Tái sử dụng" ? "step-comp3" : ""}`}
                    >
                      <div className="flex items-center space-x-3 w-full">
                        <div className="flex items-center justify-center w-6 h-6 text-gray-600 group-hover:text-gray-800 flex-shrink-0">
                          {ComponentIcon && <ComponentIcon />}
                        </div>
                        <span
                          className="flex-1 text-sm font-medium text-gray-700 group-hover:text-gray-900 truncate"
                          title={name}
                        >
                          {name}
                        </span>
                        {groupName === "Tái sử dụng" && (
                          <button
                            className="text-gray-600 hover:text-gray-800"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isAdvancedFeature) {
                                setMessage({
                                  shown: true,
                                  message:
                                    "Đây là tính năng trả phí. Vui lòng nâng cấp lên gói cao hơn để sử dụng!",
                                  severity: "warning",
                                  duration: 4000,
                                });
                                return;
                              }

                              if (comp.id) openModal(comp.id);
                            }}
                          >
                            <FiEdit />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>

      {currentReuse && selectedId.length > 0 && (
        <EditReuseCompModal
          isOpen={isModalOpen}
          onClose={closeModal}
          currentReuse={currentReuse}
        />
      )}
    </div>
  );
}

export default ListComponent;
