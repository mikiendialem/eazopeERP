import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRoles, useCreateUser } from "../hooks/useUsers";
import { formatRoleName } from "../utils";

const schema = z.object({
  fullName: z.string().min(2, "Enter a full name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
  roleId: z.coerce.number().int().positive("Choose a role"),
});

type FormValues = z.infer<typeof schema>;

export default function CreateUserForm({ onCreated }: { onCreated: () => void }) {
  const { data: roles } = useRoles();
  const createUser = useCreateUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    await createUser.mutateAsync(values);
    reset();
    onCreated();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-surface border border-gray-800 rounded-lg p-5 space-y-4">
      <p className="font-mono text-xs tracking-widest text-gray-500 uppercase">New user</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fullName" className="block font-mono text-xs text-gray-400 mb-1.5">
            Full name
          </label>
          <input
            id="fullName"
            {...register("fullName")}
            placeholder="Abebe Kebede"
            className="w-full bg-background border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
          {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="block font-mono text-xs text-gray-400 mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            {...register("email")}
            placeholder="name@eazope-erp.local"
            className="w-full bg-background border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="block font-mono text-xs text-gray-400 mb-1.5">
            Temporary password
          </label>
          <input
            id="password"
            type="password"
            {...register("password")}
            placeholder="At least 8 characters"
            className="w-full bg-background border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
          {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label htmlFor="roleId" className="block font-mono text-xs text-gray-400 mb-1.5">
            Role
          </label>
          <select
            id="roleId"
            {...register("roleId")}
            defaultValue=""
            className="w-full bg-background border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          >
            <option value="" disabled>
              Choose a role
            </option>
            {roles?.map((role) => (
              <option key={role.id} value={role.id}>
                {formatRoleName(role.name)}
              </option>
            ))}
          </select>
          {errors.roleId && <p className="text-xs text-red-400 mt-1">{errors.roleId.message}</p>}
        </div>
      </div>

      {createUser.isError && (
        <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1">
          {(createUser.error as any)?.response?.data?.error ?? "Couldn't create the user. Try again."}
        </p>
      )}

      <button
        type="submit"
        disabled={createUser.isPending}
        className="bg-accent text-gray-950 font-sans text-sm font-medium rounded-md px-4 py-2 hover:bg-cyan-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {createUser.isPending ? "Creating…" : "Create user"}
      </button>
    </form>
  );
}
