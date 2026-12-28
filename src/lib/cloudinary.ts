import { Cloudinary } from "@cloudinary/url-gen";
import { dpr, format, quality } from "@cloudinary/url-gen/actions/delivery";
import { source } from "@cloudinary/url-gen/actions/overlay";
import { fill } from "@cloudinary/url-gen/actions/resize";
import { compass } from "@cloudinary/url-gen/qualifiers/gravity";
import { Position } from "@cloudinary/url-gen/qualifiers/position";
import { text } from "@cloudinary/url-gen/qualifiers/source";
import { TextStyle } from "@cloudinary/url-gen/qualifiers/textStyle";
import { CLOUDINARY_CLOUD_NAME } from "../constants";

const cld = new Cloudinary({
    cloud: {
        cloudName: CLOUDINARY_CLOUD_NAME
    }
});
export const bannerPhoto = (imageCldPubId: string, name: string) => {
    if (!imageCldPubId || !name) {
        throw new Error("Missing image public ID or name");
    }

    return cld
        .image(imageCldPubId)
        .resize(fill())
        .overlay(
            source(
                text(name, new TextStyle("Roboto", 42).fontWeight("bold"))
                    .textColor("white")
            )
                .position(
                    new Position()
                        .gravity(compass("west"))
                        .offsetX(0.02)
                )
        )
        .delivery(format("auto"))
        .delivery(quality("auto"))
        .delivery(dpr("auto"));
}
