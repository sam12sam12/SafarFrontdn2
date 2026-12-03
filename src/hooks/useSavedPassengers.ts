import { useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import type { SavedPassengerRelation } from "@/lib/api/types";
import {
  useAddSavedPassengerMutation,
  useRemoveSavedPassengerMutation,
  useSavedPassengersQuery,
} from "@/lib/queries/passengersQueries";

export const RELATIONS: SavedPassengerRelation[] = ["family", "friend", "colleague"];

export function useSavedPassengers() {
  const { t } = useTranslation();
  const passengersQuery = useSavedPassengersQuery();
  const { data: passengers, isLoading } = passengersQuery;
  const addPassenger = useAddSavedPassengerMutation();
  const removePassenger = useRemoveSavedPassengerMutation();

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relation, setRelation] = useState<SavedPassengerRelation>("family");

  const reset = () => {
    setName("");
    setPhone("");
    setRelation("family");
  };

  const save = () => {
    if (!name.trim()) {
      showToast("error", t("editProfile.nameRequired"), t("editProfile.nameRequiredSub"));
      return;
    }
    addPassenger.mutate(
      { name, phone, relation },
      {
        onSuccess: () => {
          showToast(
            "success",
            t("savedPassengers.added"),
            t("savedPassengers.addedSub", { name: name.trim() }),
          );
          setAddOpen(false);
          reset();
        },
      },
    );
  };

  return {
    t,
    passengersQuery,
    passengers: passengers ?? [],
    isLoading,
    addOpen,
    setAddOpen,
    name,
    setName,
    phone,
    setPhone,
    relation,
    setRelation,
    isAdding: addPassenger.isPending,
    remove: (id: string) => removePassenger.mutate(id),
    save,
  };
}

export type SavedPassengersScreen = ReturnType<typeof useSavedPassengers>;
