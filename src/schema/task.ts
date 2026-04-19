import { builder } from "../builder.js";
import { z } from "zod";
import { GraphQLError } from "graphql";

builder.prismaObject('Task', {
    fields: (t) => ({
        id: t.exposeID('id'),
        title: t.exposeString('title'),
        completed: t.exposeBoolean('completed'),
        createdAt: t.expose('createdAt', { type: 'DateTime' }),
        updatedAt: t.expose('updatedAt', { type: 'DateTime' })
    })
})

builder.queryType({
    fields: (t) => ({
        tasks: t.prismaField({
            type: ['Task'],
            args: {
                completed: t.arg.boolean({required: false})
            },
            resolve: (query, _root, args, ctx) => 
                ctx.prisma.task.findMany({
                    ...query,
                    where: args.completed == null ? undefined: { completed: args.completed },
                    orderBy: { createdAt: 'desc'},
                })
        }),
        task: t.prismaField({
            type: 'Task',
            args: {
                id: t.arg.string({
                    required: true,
                    validate: { schema: z.cuid()},
                }), 
            },
            resolve: async (query, _root, args, ctx) => {
                const task = await ctx.prisma.task.findUnique({
                    ...query,
                    where: { id: args.id },
                })
                if (!task) {
                    throw new GraphQLError('Task not found', {
                         extensions: { code: 'NOT_FOUND' },
                    })
                }
                return task
            }
        })
    })
})

builder.mutationType({
    fields: (t) => ({
        addTask: t.prismaField({
            type: 'Task',
            args: {
                title: t.arg.string({
                required: true,
                validate: { schema: z.string().min(1).max(200).trim() },
                }),
            },
            resolve: (query, _root, args, ctx) =>
                ctx.prisma.task.create({
                    ...query,
                    data: { title: args.title },
                }),
        }),
        toggleTask: t.prismaField({
            type: 'Task',
            args: {
                    id: t.arg.string({
                    required: true,
                    validate: { schema: z.cuid() },
                }),
            },
            resolve: async (query, _root, args, ctx) => {
                return ctx.prisma.$transaction(async (tx) => {
                    const existing = await tx.task.findUnique({ where: { id: args.id } })
                    if (!existing) {
                        throw new GraphQLError('Task not found', {
                            extensions: { code: 'NOT_FOUND' },
                    })
                    }
                    return tx.task.update({
                        ...query,
                        where: { id: args.id },
                        data: { completed: !existing.completed },
                    })
                })
            },
        }),
        deleteTask: t.prismaField({
            type: 'Task',
            args: {
                id: t.arg.string({
                    required: true,
                    validate: { schema: z.cuid() },
                }),
            },
            resolve: async (query, _root, args, ctx) => {
                const existing = await ctx.prisma.task.findUnique({
                    where: { id: args.id },
                })
                if (!existing) {
                    throw new GraphQLError('Task not found', {
                        extensions: { code: 'NOT_FOUND' },
                    })
                }
                return ctx.prisma.task.delete({
                    ...query,
                    where: { id: args.id },
                })
            },
        }),
        updateTask: t.prismaField({
            type: 'Task',
            args: {
                    id: t.arg.string({
                        required: true,
                        validate: { schema: z.cuid() },
                    }),
                    title: t.arg.string({
                        required: true,
                        validate: { schema: z.string().trim().min(1).max(200) },
                    }),
            },
            resolve: async (query, _root, args, ctx) => {
                const existing = await ctx.prisma.task.findUnique({
                    where: { id: args.id },
                })
                if (!existing) {
                    throw new GraphQLError('Task not found', {
                     extensions: { code: 'NOT_FOUND' },
                })
                }
                return ctx.prisma.task.update({
                    ...query,
                    where: { id: args.id },
                    data: { title: args.title },
                })
            },
        }),
    })
})