import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import type { SelectModalProps } from "./interfaces/SelectModalProps";

/** Botão de filtro que abre uma lista de opções em um modal. */
export function SelectModal<T>({
  icon,
  placeholder,
  title,
  options,
  value,
  onChange,
  clearLabel = "Todos",
}: SelectModalProps<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  function choose(newValue: T | null) {
    onChange(newValue);
    setOpen(false);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${placeholder}: ${selected?.label ?? clearLabel}`}
        onPress={() => setOpen(true)}
        className={`h-11 flex-1 flex-row items-center rounded-xl border bg-white px-3 ${
          selected ? "border-blue-200" : "border-slate-200"
        }`}
      >
        <Ionicons name={icon} size={15} color="#2F80ED" />
        <Text numberOfLines={1} className={`ml-2 flex-1 text-sm ${selected ? "font-semibold text-slate-800" : "text-slate-600"}`}>
          {selected?.label ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={14} color="#94A3B8" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-center bg-black/40 px-8">
          <View className="max-h-3/4 rounded-2xl bg-white p-5">
            <Text className="mb-3 text-lg font-bold text-slate-800">{title}</Text>
            <ScrollView>
              {[{ label: clearLabel, value: null }, ...options].map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.label}
                    accessibilityState={{ selected: isSelected }}
                    className="flex-row items-center border-b border-slate-100 py-3"
                    onPress={() => choose(option.value)}
                  >
                    <Text className={`flex-1 text-base ${isSelected ? "font-bold text-[#2F80ED]" : "text-slate-700"}`}>
                      {option.label}
                    </Text>
                    {isSelected ? <Ionicons name="checkmark" size={18} color="#2F80ED" /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable className="mt-3 items-center rounded-xl bg-slate-100 py-3" onPress={() => setOpen(false)}>
              <Text className="font-semibold text-slate-600">Fechar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
