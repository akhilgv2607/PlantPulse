
package com.plantpulse.client;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Scanner;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.plantpulse.dto.MlPredictionResponse;

@Component
public class MlServiceClient {

    private final ObjectMapper objectMapper;
    private final String baseUrl;

    public MlServiceClient(
            ObjectMapper objectMapper,
            @Value("${plantpulse.ml.base-url}") String baseUrl) {

        this.objectMapper = objectMapper;
        this.baseUrl = baseUrl;
    }

    public MlPredictionResponse predict(
            String equipmentId,
            String equipmentType,
            Map<String, Double> readings) {

        try {
            Map<String, Object> requestBody = Map.of(
                    "equipment_id", equipmentId,
                    "equipment_type", equipmentType,
                    "readings", readings
            );

            String json = objectMapper.writeValueAsString(requestBody);
            byte[] body = json.getBytes(StandardCharsets.UTF_8);

            URL url = new URL(baseUrl + "/predict");
            HttpURLConnection connection =
                    (HttpURLConnection) url.openConnection();

            connection.setRequestMethod("POST");
            connection.setDoOutput(true);
            connection.setRequestProperty(
                    "Content-Type", "application/json; charset=UTF-8");
            connection.setRequestProperty(
                    "Accept", "application/json");

            connection.setFixedLengthStreamingMode(body.length);

            try (OutputStream os = connection.getOutputStream()) {
                os.write(body);
                os.flush();
            }

            int status = connection.getResponseCode();

            var inputStream = status >= 400
                    ? connection.getErrorStream()
                    : connection.getInputStream();

            String responseBody;

            try (Scanner scanner = new Scanner(
                    inputStream, StandardCharsets.UTF_8)) {
                responseBody = scanner.useDelimiter("\\A").hasNext()
                        ? scanner.next()
                        : "";
            }

            connection.disconnect();

            System.out.println("FastAPI status: " + status);
            System.out.println("FastAPI response: " + responseBody);

            if (status != 200) {
                throw new IllegalStateException(
                        "FastAPI error " + status + ": " + responseBody);
            }

            return objectMapper.readValue(
                    responseBody,
                    MlPredictionResponse.class);

        } catch (Exception ex) {
            throw new IllegalStateException(
                    "ML communication failed: " + ex.getMessage(), ex);
        }
    }
}