/**
 * Registration Layout
 *
 * Wraps all registration steps with RegistrationProvider context.
 * Includes a persistent language toggle visible on all steps.
 */

import { Stack } from "expo-router";
import { RegistrationProvider } from "../../hooks/useRegistration";

export default function RegisterLayout() {
  return (
    <RegistrationProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      />
    </RegistrationProvider>
  );
}
