// Sample events remain available in admin, but never on public routes.
export const publicEventWhere = {
  status: { in: ['COMING_SOON', 'PUBLISHED', 'CANCELLED'] },
  NOT: { name: { in: ['Why Do We Dream?', 'Can Machines Be Creative?'], mode: 'insensitive' as const } },
}
