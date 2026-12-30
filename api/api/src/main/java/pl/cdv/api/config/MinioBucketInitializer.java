package pl.cdv.api.config;

import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

// Creates the invoices bucket on startup, so a fresh installation can accept uploads.
@Slf4j
@Component
@RequiredArgsConstructor
public class MinioBucketInitializer implements ApplicationRunner {

    private static final String BUCKET = "invoices";

    private final MinioClient minioClient;

    @Override
    public void run(ApplicationArguments args) {
        try {
            if (!minioClient.bucketExists(BucketExistsArgs.builder().bucket(BUCKET).build())) {
                minioClient.makeBucket(MakeBucketArgs.builder().bucket(BUCKET).build());
                log.info("Created MinIO bucket {}", BUCKET);
            }
        } catch (Exception e) {
            log.warn("Could not create MinIO bucket {}", BUCKET, e);
        }
    }
}
