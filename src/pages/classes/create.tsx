import { CreateView } from "@/components/refine-ui/views/create-view.tsx";
import { Breadcrumb } from "@/components/refine-ui/layout/breadcrumb.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useBack, useList } from "@refinedev/core";
import { Separator } from "@/components/ui/separator.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "@refinedev/react-hook-form"
import { useFieldArray } from "react-hook-form";
import { classSchema } from "@/lib/schema.ts";
import * as z from "zod";

import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { Loader2 } from "lucide-react";
import UploadWidget from "@/components/upload-widget.tsx";
import { Subject, UploadWidgetValue, User } from "@/types";
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "@/constants";
import { days } from "@/pages/catalog";


const Create = () => {
    const back = useBack();

    const form = useForm({
        resolver: zodResolver(classSchema),
        defaultValues: { name: "", description: "", capacity: 50, status: "active", schedules: [] },
        refineCoreProps: {
            resource: "classes",
            action: "create",
            redirect: "show",
        }
    });

    const {
        refineCore: { onFinish },
        handleSubmit,
        formState: { isSubmitting, errors },
        control,
    } = form;
    const { fields: schedules, append, remove } = useFieldArray({ control, name: "schedules" });

    const onSubmit = async (values: z.infer<typeof classSchema>) => {
        try {
            await onFinish(values);
        } catch (error) {
            console.error("Error creating class:", error);
        }
    };

    const { query: subjectQuery } = useList<Subject>({
        resource: 'subjects',
        pagination: {
            pageSize: 100
        }
    })

    const { query: teacherQuery } = useList<User>({
        resource: 'users',
        filters: [
            { field: 'role', operator: 'eq', value: 'teacher' }
        ],
        pagination: {
            pageSize: 100
        }
    })

    const subjects = subjectQuery.data?.data ?? [];
    const subjectLoading = subjectQuery.isLoading;

    const teachers = teacherQuery.data?.data ?? [];
    const teacherLoading = teacherQuery.isLoading;

    const bannerPublicId = form.watch('bannerCldPubId');

    const setBannerImage = (file: UploadWidgetValue | null) => {
        const update = { shouldValidate: true, shouldDirty: true };
        form.setValue("bannerUrl", file?.url ?? "", update);
        form.setValue("bannerCldPubId", file?.publicId ?? "", update);
    }
    return (
        <CreateView className="class-view">
            <Breadcrumb />

            <h1 className="page-title">Create a Class</h1>
            <div className="intro-row">
                <p>Provide the required information below to add a class.</p>
                <Button onClick={() => back()}>Go Back</Button>
            </div>

            <Separator />

            <div className="my-4 flex items-center">
                <Card className="class-form-card">
                    <CardHeader className="relative z-10">
                        <CardTitle className="text-2xl pb-0 font-bold text-gradient-orange">
                            Fill out form
                        </CardTitle>
                    </CardHeader>

                    <Separator />

                    <CardContent className="mt-7">
                        <Form {...form}>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                {CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET && <div className="space-y-3">
                                    <FormField
                                        control={control}
                                        name="bannerUrl"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Banner Image
                                                </FormLabel>
                                                <FormControl>
                                                    <UploadWidget value={field.value ? {
                                                        url: field.value,
                                                        publicId: bannerPublicId ?? ''
                                                    } : null}
                                                        onChange={setBannerImage}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                                {errors.bannerCldPubId && !errors.bannerUrl &&
                                                    (<p className="text-destructive test-sm">
                                                        {errors.bannerCldPubId.message?.toString()}
                                                    </p>)}
                                            </FormItem>
                                        )}
                                    />
                                </div>}
                                <FormField
                                    control={control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                Class Name <span className="text-orange-600">*</span>
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Introduction to Biology - Section A"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <FormField
                                        control={control}
                                        name="subjectId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Subject <span className="text-orange-600">*</span>
                                                </FormLabel>
                                                <Select
                                                    onValueChange={(value) =>
                                                        field.onChange(Number(value))
                                                    }
                                                    value={field.value?.toString()}
                                                    disabled={subjectLoading}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select a subject" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {subjects.map((subject) => (
                                                            <SelectItem
                                                                key={subject.id}
                                                                value={subject.id.toString()}
                                                            >
                                                                {subject.name} ({subject.code})
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {subjectQuery.isError && (
                                                    <FormDescription role="alert" className="text-destructive">
                                                        Could not load subjects. {subjectQuery.error.message}
                                                    </FormDescription>
                                                )}
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={control}
                                        name="teacherId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Teacher <span className="text-orange-600">*</span>
                                                </FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    value={field.value}
                                                    disabled={teacherLoading}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select a teacher" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {teachers.map((teacher) => (
                                                            <SelectItem
                                                                key={teacher.id}
                                                                value={teacher.id.toString()}
                                                            >
                                                                {teacher.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {teacherQuery.isError && (
                                                    <FormDescription role="alert" className="text-destructive">
                                                        Could not load teachers. {teacherQuery.error.message}
                                                    </FormDescription>
                                                )}
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <FormField
                                        control={control}
                                        name="capacity"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Capacity</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        placeholder="30"
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            field.onChange(value ? Number(value) : undefined);
                                                        }}
                                                        value={(field.value as number | undefined) ?? ""}
                                                        name={field.name}
                                                        ref={field.ref}
                                                        onBlur={field.onBlur}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={control}
                                        name="status"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Status <span className="text-orange-600">*</span>
                                                </FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    value={field.value}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue placeholder="Select status" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="active">Active</SelectItem>
                                                        <SelectItem value="inactive">Inactive</SelectItem>
                                                            <SelectItem value="archived">Archived</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Description</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Brief description about the class"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <fieldset className="space-y-3">
                                    <legend className="text-sm font-medium">Weekly schedule</legend>
                                    {schedules.map((schedule, index) => <div key={schedule.id} className="flex flex-wrap items-end gap-2">
                                        <label className="grid gap-1 text-sm">Day
                                            <select className="h-9 rounded-md border bg-background px-2" {...form.register(`schedules.${index}.day`)}>
                                                {days.map(day => <option key={day}>{day}</option>)}
                                            </select>
                                        </label>
                                        <label className="grid gap-1 text-sm">Starts<Input type="time" required {...form.register(`schedules.${index}.startTime`)} /></label>
                                        <label className="grid gap-1 text-sm">Ends<Input type="time" required {...form.register(`schedules.${index}.endTime`)} /></label>
                                        <Button type="button" variant="ghost" onClick={() => remove(index)}>Remove</Button>
                                    </div>)}
                                    <Button type="button" variant="outline" disabled={schedules.length >= 30}
                                        onClick={() => append({ day: "Monday", startTime: "09:00", endTime: "10:00" })}>Add time</Button>
                                </fieldset>
                                <Separator />

                                <Button type="submit" size="lg" className="w-full">
                                    {isSubmitting ? (
                                        <div className="flex gap-1">
                                            <span>Creating Class...</span>
                                            <Loader2 className="inline-block ml-2 animate-spin" />
                                        </div>
                                    ) : (
                                        "Create Class"
                                    )}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </CreateView>
    );
};

export default Create;
