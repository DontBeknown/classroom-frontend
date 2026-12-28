import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useShow } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { AdvancedImage } from "@cloudinary/react";
import { bannerPhoto } from "@/lib/cloudinary";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIdentity } from "@/lib/identity";
import { send } from "@/lib/api";
import { initials, statusText, type RecordRow } from "@/pages/catalog";
import { Confirm, Invite, Roster, Seats } from "@/pages/records";

const Show = () => {
    const { role } = useIdentity();
    const { id } = useParams();
    const navigate = useNavigate();
    const { query } = useShow<RecordRow>({ resource: "classes", id });
    const [deleteError, setDeleteError] = useState("");
    const [deleting, setDeleting] = useState(false);

    const classDetails = query.data?.data;
    const { isLoading, isError } = query;

    if (isLoading || isError || !classDetails) {
        return (
            <ShowView className="class-view class-show">
                <ShowViewHeader resource="classes" title="Class Details" />
                <p className="state-message" role={isError ? "alert" : "status"}>
                    {isLoading ? "Loading class detail..." : query.error?.message ?? "No data available"}
                </p>
            </ShowView>
        )
    }

    const teacherName = classDetails.teacher?.name ?? "Unknown";
    const { name, description, status,
        bannerUrl, bannerCldPubId, subject, teacher, department, } = classDetails;
    const refresh = () => { void query.refetch(); };

    return (
        <ShowView className="class-view class-show">
            <ShowViewHeader resource="classes" title="Class Details">
                {role === "admin" && <Confirm title={`Delete ${name}?`} description="Remove all enrollments before deleting this class." onConfirm={async () => {
                    setDeleteError("");
                    setDeleting(true);
                    try { await send(`classes/${classDetails.id}`, "DELETE"); navigate("/classes"); }
                    catch (error) { setDeleteError((error as Error).message); setDeleting(false); }
                }}>
                    <Button variant="destructive" disabled={deleting}>Delete</Button>
                </Confirm>}
            </ShowViewHeader>
            {deleteError && <p className="state-message is-error" role="alert">{deleteError}</p>}
            <div className="banner">
                {bannerCldPubId ? (
                    <AdvancedImage alt="Class banner" cldImg={bannerPhoto(bannerCldPubId, name)} />
                ) : bannerUrl ? (
                    <img src={bannerUrl} alt="Class banner" />
                ) : (
                    <div className="placeholder" />
                )}
            </div>

            <Card className="details-card">
                <div className="details-header">
                    <div>
                        <h1>{name}</h1>
                        <p>{description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Seats row={classDetails} />
                        <Badge variant={status === "active" ?
                            "default" : "secondary"} data-status={status}>
                            {status ? statusText[status] : "Unknown"}
                        </Badge>
                    </div>
                </div>
                <div className="details-grid">
                    <div className="instructor">
                        <p>Instructor</p>
                        <div>
                            <Avatar className="size-13">
                                <AvatarImage src={teacher?.image} alt={teacherName} />
                                <AvatarFallback>{initials(teacherName)}</AvatarFallback>
                            </Avatar>

                            <div>
                                <p>{teacherName}</p>
                            </div>
                        </div>
                    </div>
                    <div className="department">
                        <p>Department</p>

                        <div>
                            <p>{department?.name}</p>
                            <p>{department?.description}</p>
                        </div>
                    </div>
                </div>
                <Separator />
                <div className="subject">
                    <p>Subject</p>
                    <div>
                        <Badge variant="outline">Code: {subject?.code}</Badge>
                        <p>{subject?.name}</p>
                        <p>{subject?.description}</p>
                    </div>
                </div>
                <Separator />

                <section className="space-y-2">
                    <h2 className="text-sm font-semibold">Weekly schedule</h2>
                    {classDetails.schedules?.length ? <ul className="schedule-list">{classDetails.schedules.map(entry =>
                        <li key={`${entry.day}/${entry.startTime}`}><strong>{entry.day}</strong><span>{entry.startTime}–{entry.endTime}</span></li>)}</ul>
                        : <p className="text-muted-foreground text-sm">No schedule has been set.</p>}
                </section>
            </Card>
            {role !== "student" && <>
                <Invite row={classDetails} reload={refresh} />
                <Roster key={classDetails.id} row={classDetails} onUpdate={refresh} />
            </>}
        </ShowView>
    );
}

export default Show;
