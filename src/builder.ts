import SchemaBuilder from "@pothos/core";
import PrismaPlugin from "@pothos/plugin-prisma";
import ZodPlugin from "@pothos/plugin-zod";
import type PrismaTypes from "../generated/pothos-types.js";
import { getDatamodel } from "../generated/pothos-types.js";    
import { prisma, type Context } from "./context.js";
import { DateTimeResolver } from "graphql-scalars";

const builder = new SchemaBuilder<{
    Context: Context;
    PrismaTypes: PrismaTypes;
    Scalars: {
        DateTime: { Input: Date; Output: Date; }
    }
}>({
    plugins: [PrismaPlugin, ZodPlugin],
    prisma: {
        client: prisma,
        dmmf: getDatamodel()
    }
})

builder.addScalarType('DateTime', DateTimeResolver, {});

export { builder }
