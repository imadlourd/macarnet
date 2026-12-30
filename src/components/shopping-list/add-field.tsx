// what: the "Add an item" box above the list; Done adds what was typed and clears the box.
import { useRef } from "react";

import { type InputRef, TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";
import { shoppingActions } from "@/stores/shopping-store";

export function AddField() {
  // why: the box owns its text while typing, so keystrokes re-render nothing; submit reads the last value.
  const text = useRef("");
  const input = useRef<InputRef>(null);

  const submit = () => {
    shoppingActions.addByHand(text.current);
    text.current = "";
    input.current?.clear();
  };

  return (
    <TextInput
      ref={input}
      onChangeText={value => {
        text.current = value;
      }}
      placeholder={t.shopping.addPlaceholder}
      returnKeyType="done"
      submitBehavior="submit"
      onSubmitEditing={submit}
    />
  );
}
