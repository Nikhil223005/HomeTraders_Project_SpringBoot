package com.example.demo.config;

import java.net.URI;

import javax.sql.DataSource;

import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.zaxxer.hikari.HikariDataSource;

@Configuration(proxyBeanMethods = false)
public class DataSourceConfiguration {

	private static final int TIDB_DEFAULT_PORT = 4000;
	private static final String DEFAULT_DATABASE = "/homesteader";
	private static final String DEFAULT_QUERY = "?sslMode=VERIFY_IDENTITY";

	@Bean
	@ConfigurationProperties("spring.datasource.hikari")
	public DataSource dataSource(DataSourceProperties properties) {
		properties.setUrl(toJdbcUrl(properties.getUrl()));
		return properties.initializeDataSourceBuilder()
				.type(HikariDataSource.class)
				.build();
	}

	static String toJdbcUrl(String databaseUrl) {
		String value = databaseUrl == null ? "" : databaseUrl.trim();
		if (value.startsWith("jdbc:")) {
			return value;
		}
		if (value.isEmpty()) {
			throw new IllegalStateException("DB_URL is required for the TiDB Cloud connection.");
		}
		if (value.contains("://") && !value.startsWith("mysql://")) {
			throw new IllegalStateException(
					"DB_URL must use jdbc:mysql://, mysql://, or a TiDB host address.");
		}

		URI uri;
		try {
			uri = URI.create(value.startsWith("mysql://") ? value : "mysql://" + value);
		} catch (IllegalArgumentException error) {
			throw new IllegalStateException("DB_URL is not a valid MySQL URL.", error);
		}
		if (uri.getHost() == null) {
			throw new IllegalStateException("DB_URL must include a valid database host.");
		}

		String host = uri.getHost();
		if (host.contains(":") && !host.startsWith("[")) {
			host = "[" + host + "]";
		}
		String path = uri.getRawPath() == null || uri.getRawPath().isBlank()
				? DEFAULT_DATABASE
				: uri.getRawPath();
		String query = uri.getRawQuery() == null ? DEFAULT_QUERY : "?" + uri.getRawQuery();
		int port = uri.getPort() < 0 ? TIDB_DEFAULT_PORT : uri.getPort();
		return "jdbc:mysql://" + host + ":" + port
				+ path + query;
	}
}
