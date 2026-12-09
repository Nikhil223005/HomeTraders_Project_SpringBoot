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

	@Bean
	@ConfigurationProperties("spring.datasource.hikari")
	public DataSource dataSource(DataSourceProperties properties) {
		properties.setUrl(toJdbcUrl(properties.getUrl()));
		return properties.initializeDataSourceBuilder()
				.type(HikariDataSource.class)
				.build();
	}

	static String toJdbcUrl(String databaseUrl) {
		if (databaseUrl != null && databaseUrl.startsWith("jdbc:")) {
			return databaseUrl;
		}
		if (databaseUrl == null || !databaseUrl.startsWith("mysql://")) {
			throw new IllegalStateException(
					"DB_URL must start with jdbc:mysql:// or mysql:// for TiDB Cloud.");
		}

		URI uri;
		try {
			uri = URI.create(databaseUrl);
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
		String path = uri.getRawPath() == null ? "" : uri.getRawPath();
		String query = uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery();
		return "jdbc:mysql://" + host + (uri.getPort() < 0 ? "" : ":" + uri.getPort())
				+ path + query;
	}
}
