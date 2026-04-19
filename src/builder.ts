import SchemaBuilder from "@pothos/core";
import PrismaPlugin from "@pothos/plugin-prisma";
import ZodPlugin from "@pothos/plugin-zod";
import type PrismaTypes from "../generated/pothos-types.js";
import { getDatamodel } from "../generated/pothos-types.js";    
import { prisma, type Context } from './context.js';

export const builder = new SchemaBuilder<{
    Context: Context;
    PrismaTypes: PrismaTypes;
}>({
    plugins: [PrismaPlugin, ZodPlugin],
    prisma: {
        client: prisma,
        dmmf: getDatamodel()
    }
})
