package com.example.demo.entitys;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Column;

@Entity
public class FertilizerGuidance {
	@Id
	private String id;
	private String crop;
	private String product;
	private String type;
	private String dosage;
	@Column(name = "usage_instructions", length = 2000)
	private String usage;
	private String npkRatio;
	private String applicationStage;
	private String agencyName;
	private String season;
	@Column(length = 1000)
	private String precautions;
	@Column(length = 2048)
	private String image;
	private String cropMr;
	private String productMr;
	private String typeMr;
	private String dosageMr;
	@Column(name = "usage_instructions_mr", length = 2000)
	private String usageMr;
	private String npkRatioMr;
	private String applicationStageMr;
	private String seasonMr;
	@Column(length = 1000)
	private String precautionsMr;

	public String getId() { return id; }
	public void setId(String id) { this.id = id; }
	public String getCrop() { return crop; }
	public void setCrop(String crop) { this.crop = crop; }
	public String getProduct() { return product; }
	public void setProduct(String product) { this.product = product; }
	public String getType() { return type; }
	public void setType(String type) { this.type = type; }
	public String getDosage() { return dosage; }
	public void setDosage(String dosage) { this.dosage = dosage; }
	public String getUsage() { return usage; }
	public void setUsage(String usage) { this.usage = usage; }
	public String getNpkRatio() { return npkRatio; }
	public void setNpkRatio(String npkRatio) { this.npkRatio = npkRatio; }
	public String getApplicationStage() { return applicationStage; }
	public void setApplicationStage(String applicationStage) { this.applicationStage = applicationStage; }
	public String getAgencyName() { return agencyName; }
	public void setAgencyName(String agencyName) { this.agencyName = agencyName; }
	public String getSeason() { return season; }
	public void setSeason(String season) { this.season = season; }
	public String getPrecautions() { return precautions; }
	public void setPrecautions(String precautions) { this.precautions = precautions; }
	public String getImage() { return image; }
	public void setImage(String image) { this.image = image; }
	public String getCropMr() { return cropMr; }
	public void setCropMr(String cropMr) { this.cropMr = cropMr; }
	public String getProductMr() { return productMr; }
	public void setProductMr(String productMr) { this.productMr = productMr; }
	public String getTypeMr() { return typeMr; }
	public void setTypeMr(String typeMr) { this.typeMr = typeMr; }
	public String getDosageMr() { return dosageMr; }
	public void setDosageMr(String dosageMr) { this.dosageMr = dosageMr; }
	public String getUsageMr() { return usageMr; }
	public void setUsageMr(String usageMr) { this.usageMr = usageMr; }
	public String getNpkRatioMr() { return npkRatioMr; }
	public void setNpkRatioMr(String npkRatioMr) { this.npkRatioMr = npkRatioMr; }
	public String getApplicationStageMr() { return applicationStageMr; }
	public void setApplicationStageMr(String applicationStageMr) { this.applicationStageMr = applicationStageMr; }
	public String getSeasonMr() { return seasonMr; }
	public void setSeasonMr(String seasonMr) { this.seasonMr = seasonMr; }
	public String getPrecautionsMr() { return precautionsMr; }
	public void setPrecautionsMr(String precautionsMr) { this.precautionsMr = precautionsMr; }
}
