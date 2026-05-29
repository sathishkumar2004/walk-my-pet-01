import React from "react";
import { Redirect } from "expo-router";

export default function DogWalkingRedirect() {
    return <Redirect href="/service/pet_walking" />;
}